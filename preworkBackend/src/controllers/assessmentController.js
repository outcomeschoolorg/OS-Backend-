import { Attempt } from '../models/Attempt.js';
import { Question } from '../models/Question.js';
import { calculateScores } from '../services/scoringService.js';
import { TEST_DURATION_SECONDS } from '../utils/constants.js';

const getRemainingSeconds = (attempt) => {
  const elapsed = Math.floor((Date.now() - new Date(attempt.startedAt).getTime()) / 1000);
  return Math.max(TEST_DURATION_SECONDS - elapsed, 0);
};

const finalizeAttempt = async ({ attemptId, studentId, forcedStatus, now = new Date() }) => {
  let attempt = await Attempt.findOne({ _id: attemptId, student: studentId });
  if (!attempt) return null;

  // Idempotent behavior: if already finalized by another request, return it.
  if (attempt.status !== 'in_progress') return attempt;

  const questions = await Question.find({ _id: { $in: attempt.questionIds } });
  const { areaScores, totalScore, passed } = calculateScores({
    questions,
    answers: attempt.answers
  });

  const elapsed = Math.floor((now.getTime() - new Date(attempt.startedAt).getTime()) / 1000);
  const isExpired = forcedStatus === 'expired' || elapsed >= TEST_DURATION_SECONDS;

  const update = {
    areaScores,
    totalScore,
    passed,
    status: isExpired ? 'expired' : 'submitted',
    submittedAt: now,
    durationSeconds: isExpired ? TEST_DURATION_SECONDS : Math.min(elapsed, TEST_DURATION_SECONDS)
  };

  const updated = await Attempt.findOneAndUpdate(
    { _id: attemptId, student: studentId, status: 'in_progress' },
    { $set: update },
    { new: true }
  );

  if (updated) return updated;

  // Another request finalized between read and update.
  attempt = await Attempt.findOne({ _id: attemptId, student: studentId });
  return attempt;
};

export const checkStatus = async (req, res) => {
  const completed = await Attempt.findOne(
    { student: req.user._id, status: { $in: ['submitted', 'expired'] } }
  );
  if (completed) {
    return res.json({ alreadyAttempted: true, attemptId: completed._id });
  }
  const inProgress = await Attempt.findOne({ student: req.user._id, status: 'in_progress' });
  if (inProgress) {
    if (getRemainingSeconds(inProgress) <= 0) {
      const finalized = await finalizeAttempt({
        attemptId: inProgress._id,
        studentId: req.user._id,
        forcedStatus: 'expired'
      });
      return res.json({ alreadyAttempted: true, attemptId: finalized?._id || inProgress._id });
    }
    return res.json({ alreadyAttempted: false, inProgress: true });
  }
  return res.json({ alreadyAttempted: false, inProgress: false });
};

export const startAssessment = async (req, res) => {
  // Prevent users who have already completed the assessment from starting again
  const completed = await Attempt.findOne(
    { student: req.user._id, status: { $in: ['submitted', 'expired'] } }
  );
  if (completed) {
    return res.status(403).json({
      message: 'You have already completed the assessment. Each account is limited to one attempt.',
      attemptId: completed._id
    });
  }

  const existing = await Attempt.findOne({ student: req.user._id, status: 'in_progress' });
  if (existing) {
    if (getRemainingSeconds(existing) <= 0) {
      const finalized = await finalizeAttempt({
        attemptId: existing._id,
        studentId: req.user._id,
        forcedStatus: 'expired'
      });
      return res.status(403).json({
        message: 'You have already completed the assessment. Each account is limited to one attempt.',
        attemptId: finalized?._id || existing._id
      });
    }
    const remainingSeconds = getRemainingSeconds(existing);
    return res.json({ attemptId: existing._id, remainingSeconds });
  }

  const questions = await Question.find({}).sort({ order: 1 }).select('_id');
  if (!questions.length) {
    return res.status(400).json({ message: 'No questions found. Seed questions first.' });
  }

  const attempt = await Attempt.create({
    student: req.user._id,
    startedAt: new Date(),
    questionIds: questions.map((q) => q._id)
  });

  res.status(201).json({ attemptId: attempt._id, remainingSeconds: TEST_DURATION_SECONDS });
};

export const getAttemptPage = async (req, res) => {
  const page = Number(req.query.page || 1);
  const pageSize = 1;

  const attempt = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id });
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
  if (attempt.status !== 'in_progress') return res.status(400).json({ message: 'Attempt is not active' });

  const remainingSeconds = getRemainingSeconds(attempt);
  if (remainingSeconds <= 0) {
    const finalized = await finalizeAttempt({
      attemptId: attempt._id,
      studentId: req.user._id,
      forcedStatus: 'expired'
    });
    return res.status(410).json({
      message: 'Assessment time expired',
      attemptId: finalized?._id || attempt._id
    });
  }

  const totalQuestions = attempt.questionIds.length;
  const totalPages = Math.ceil(totalQuestions / pageSize);
  if (page < 1 || page > totalPages) {
    return res.status(400).json({ message: 'Invalid page' });
  }

  const idx = page - 1;
  const questionId = attempt.questionIds[idx];
  const question = await Question.findById(questionId).select('prompt coreArea options order');

  const existingAnswer = attempt.answers.find((a) => String(a.question) === String(questionId));

  res.json({
    attemptId: attempt._id,
    page,
    totalPages,
    totalQuestions,
    remainingSeconds,
    question,
    selectedValue: existingAnswer?.selectedValue ?? null
  });
};

export const saveAnswer = async (req, res) => {
  const { questionId, selectedValue } = req.body;

  if (typeof selectedValue !== 'number') {
    return res.status(400).json({ message: 'selectedValue must be a number' });
  }

  const attempt = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id });
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
  if (attempt.status !== 'in_progress') return res.status(400).json({ message: 'Attempt is not active' });

  if (getRemainingSeconds(attempt) <= 0) {
    const finalized = await finalizeAttempt({
      attemptId: attempt._id,
      studentId: req.user._id,
      forcedStatus: 'expired'
    });
    return res.status(410).json({
      message: 'Assessment time expired',
      attemptId: finalized?._id || attempt._id
    });
  }

  const allowed = attempt.questionIds.some((id) => String(id) === String(questionId));
  if (!allowed) return res.status(400).json({ message: 'Question not part of this attempt' });

  const question = await Question.findById(questionId).select('options');
  if (!question?.options.some((option) => option.value === selectedValue)) {
    return res.status(400).json({ message: 'selectedValue is not one of the options' });
  }

  const idx = attempt.answers.findIndex((a) => String(a.question) === String(questionId));
  if (idx >= 0) {
    attempt.answers[idx].selectedValue = selectedValue;
  } else {
    attempt.answers.push({ question: questionId, selectedValue });
  }

  try {
    await attempt.save();
    return res.json({ message: 'Answer saved' });
  } catch (err) {
    if (err?.name === 'VersionError') {
      const latest = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id });
      if (latest && latest.status !== 'in_progress') {
        return res.status(410).json({
          message: 'Assessment time expired',
          attemptId: latest._id
        });
      }
      return res.status(409).json({ message: 'Attempt was updated. Please retry.' });
    }
    throw err;
  }
};

export const submitAssessment = async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id });
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
  if (attempt.status === 'submitted' || attempt.status === 'expired') {
    return res.json({ attemptId: attempt._id, status: attempt.status });
  }
  if (attempt.status !== 'in_progress') return res.status(400).json({ message: 'Attempt is not active' });

  const now = new Date();
  const finalized = await finalizeAttempt({
    attemptId: attempt._id,
    studentId: req.user._id,
    forcedStatus: getRemainingSeconds(attempt) <= 0 ? 'expired' : 'submitted',
    now
  });

  res.json({
    attemptId: finalized?._id || attempt._id,
    status: finalized?.status || 'submitted'
  });
};

export const getResult = async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.params.attemptId, student: req.user._id }).populate(
    'student',
    'fullName email'
  );

  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
  if (!['submitted', 'expired'].includes(attempt.status)) {
    return res.status(400).json({ message: 'Result unavailable' });
  }

  const hours = Math.floor(attempt.durationSeconds / 3600);
  const minutes = Math.floor((attempt.durationSeconds % 3600) / 60);

  res.json({
    student: {
      fullName: attempt.student.fullName,
      email: attempt.student.email
    },
    attemptId: attempt._id,
    passed: attempt.passed,
    totalScore: attempt.totalScore,
    areaScores: attempt.areaScores,
    duration: { hours, minutes }
  });
};
