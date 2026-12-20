import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  setDoc,
  getDocs,
  deleteDoc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { AppState, SchoolClass, Student, WeeklyLesson, QuizSubmission, PeriodicEvaluation, WeekAccessConfig } from './types';

const app = initializeApp(firebaseConfig);
/* CRITICAL: The app will break without firebaseConfig.firestoreDatabaseId */
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Validates connection to Firestore at app launch
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection test: Client is offline, using offline cache.');
      return false;
    }
    // Document might not exist yet, but connection was made
    return true;
  }
}

/**
 * Cloud Real-Time Services for Online Multi-Device Synchronisation
 */

// 1. Save or update a single student submission to cloud
export async function pushSubmissionToCloud(sub: QuizSubmission): Promise<void> {
  const path = `submissions/${sub.id}`;
  try {
    await setDoc(doc(db, 'submissions', sub.id), sub, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 2. Delete a submission from cloud (e.g. when teacher reopens a test)
export async function deleteSubmissionFromCloud(subId: string): Promise<void> {
  const path = `submissions/${subId}`;
  try {
    await deleteDoc(doc(db, 'submissions', subId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// 3. Save or update a single student to cloud
export async function pushStudentToCloud(student: Student): Promise<void> {
  const path = `students/${student.id}`;
  try {
    await setDoc(doc(db, 'students', student.id), student, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 4. Batch push students to cloud
export async function pushBatchStudentsToCloud(students: Student[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    students.forEach(st => {
      batch.set(doc(db, 'students', st.id), st, { merge: true });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'students');
  }
}

// 5. Delete a student from cloud
export async function deleteStudentFromCloud(studentId: string): Promise<void> {
  const path = `students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// 6. Save or update a class to cloud
export async function pushClassToCloud(cls: SchoolClass): Promise<void> {
  const path = `classes/${cls.id}`;
  try {
    await setDoc(doc(db, 'classes', cls.id), cls, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 7. Delete a class from cloud
export async function deleteClassFromCloud(classId: string): Promise<void> {
  const path = `classes/${classId}`;
  try {
    await deleteDoc(doc(db, 'classes', classId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// 8. Save or update a lesson to cloud
export async function pushLessonToCloud(lesson: WeeklyLesson): Promise<void> {
  const path = `lessons/${lesson.id}`;
  try {
    await setDoc(doc(db, 'lessons', lesson.id), lesson, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 9. Batch push all lessons to cloud
export async function pushAllLessonsToCloud(lessons: WeeklyLesson[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    lessons.forEach(l => {
      batch.set(doc(db, 'lessons', l.id), l, { merge: true });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'lessons');
  }
}

// 10. Save or update periodic evaluation to cloud
export async function pushPeriodicEvaluationToCloud(record: PeriodicEvaluation): Promise<void> {
  const path = `periodicEvaluations/${record.id}`;
  try {
    await setDoc(doc(db, 'periodicEvaluations', record.id), record, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 10b. Delete periodic evaluation from cloud
export async function deletePeriodicEvaluationFromCloud(evalId: string): Promise<void> {
  const path = `periodicEvaluations/${evalId}`;
  try {
    await deleteDoc(doc(db, 'periodicEvaluations', evalId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// 11. Save global system settings to cloud
export async function pushSystemSettingsToCloud(settings: Partial<{
  schoolName: string;
  academicYear: string;
  academicYears: string[];
  teacherPasswordHash: string;
  subjects: string[];
  weekAccessConfig: any;
  isClassGardenPublic: boolean;
  soundEnabled: boolean;
  passingScoreDefault: number;
}> | Record<string, any>): Promise<void> {
  const path = 'systemSettings/global';
  try {
    await setDoc(doc(db, 'systemSettings', 'global'), settings, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 11b. Fetch system settings from cloud
export async function fetchSystemSettingsFromCloud(): Promise<Record<string, any> | null> {
  const path = 'systemSettings/global';
  try {
    const snap = await getDocFromServer(doc(db, 'systemSettings', 'global')).catch(() => null);
    if (snap && snap.exists()) {
      return snap.data();
    }
    return null;
  } catch (err) {
    console.warn('Could not fetch system settings from cloud:', err);
    return null;
  }
}

// 11c. Fetch latest teacher password from cloud
export async function fetchTeacherPasswordFromCloud(): Promise<string | null> {
  const settings = await fetchSystemSettingsFromCloud();
  if (settings && typeof settings.teacherPasswordHash === 'string' && settings.teacherPasswordHash.trim()) {
    return settings.teacherPasswordHash.trim();
  }
  return null;
}

// 11d. Push updated teacher password to cloud
export async function pushTeacherPasswordToCloud(newPassword: string): Promise<void> {
  const path = 'systemSettings/global';
  try {
    await setDoc(doc(db, 'systemSettings', 'global'), { teacherPasswordHash: newPassword.trim() }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 11e. Push updated week access config to cloud for multi-device sync
export async function pushWeekAccessConfigToCloud(config: WeekAccessConfig): Promise<void> {
  const path = 'systemSettings/global';
  try {
    await setDoc(
      doc(db, 'systemSettings', 'global'),
      {
        weekAccessConfig: config,
        weekAccessUpdatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 11f. Fetch latest week access configuration from cloud
export async function fetchWeekAccessConfigFromCloud(): Promise<WeekAccessConfig | null> {
  const settings = await fetchSystemSettingsFromCloud();
  if (settings && settings.weekAccessConfig && typeof settings.weekAccessConfig === 'object') {
    return settings.weekAccessConfig as WeekAccessConfig;
  }
  return null;
}

// 12. Full database initialization & cloud push
export async function uploadFullAppStateToCloud(state: AppState): Promise<void> {
  try {
    // Push settings including teacher password, subjects, and week access config
    await pushSystemSettingsToCloud({
      schoolName: state.schoolName,
      academicYear: state.academicYear,
      academicYears: state.academicYears,
      teacherPasswordHash: state.teacherPasswordHash,
      subjects: state.subjects,
      weekAccessConfig: state.weekAccessConfig || state.settings?.weekAccessConfig,
    });

    // Push classes
    for (const c of state.classes) {
      await pushClassToCloud(c);
    }

    // Push students
    for (const s of state.students) {
      await pushStudentToCloud(s);
    }

    // Push lessons
    for (const l of state.lessons) {
      await pushLessonToCloud(l);
    }

    // Push submissions
    for (const sub of state.submissions) {
      await pushSubmissionToCloud(sub);
    }

    // Push evaluations
    for (const pe of state.periodicEvaluations) {
      await pushPeriodicEvaluationToCloud(pe);
    }
  } catch (err) {
    console.error('Failed to upload full state to cloud:', err);
  }
}
