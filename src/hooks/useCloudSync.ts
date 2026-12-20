import { useState, useEffect, useRef } from 'react';
import {
  collection,
  onSnapshot,
  getDocs,
  getDocFromServer,
  doc,
} from 'firebase/firestore';
import {
  db,
  testFirestoreConnection,
  pushSubmissionToCloud,
  pushStudentToCloud,
  pushClassToCloud,
  pushLessonToCloud,
  pushPeriodicEvaluationToCloud,
  pushSystemSettingsToCloud,
  uploadFullAppStateToCloud,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { AppState, QuizSubmission, Student, SchoolClass, WeeklyLesson, PeriodicEvaluation } from '../types';

export function useCloudSync(
  appState: AppState,
  setAppState: React.Dispatch<React.SetStateAction<AppState>>
) {
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const isInitialLoadDone = useRef<boolean>(false);

  // 1. Connection check on mount
  useEffect(() => {
    let isMounted = true;
    testFirestoreConnection().then(connected => {
      if (isMounted) {
        setIsCloudConnected(connected);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Real-time Listeners for Online Multi-Device Synchronisation
  useEffect(() => {
    if (!isCloudConnected) return;

    // Check if cloud has data, if completely empty, seed from current appState once
    const checkAndSeedCloud = async () => {
      try {
        const classesSnap = await getDocs(collection(db, 'classes'));
        if (classesSnap.empty) {
          setIsSyncing(true);
          await uploadFullAppStateToCloud(appState);
          setIsSyncing(false);
        } else {
          // If classes exist, also check and retrieve the latest cloud systemSettings
          const settingsSnap = await getDocFromServer(doc(db, 'systemSettings', 'global')).catch(() => null);
          if (settingsSnap && settingsSnap.exists()) {
            const data = settingsSnap.data();
            const cloudWeekAccess = (data.weekAccessConfig && typeof data.weekAccessConfig === 'object')
              ? data.weekAccessConfig
              : undefined;

            setAppState(prev => ({
              ...prev,
              schoolName: data.schoolName || prev.schoolName,
              academicYear: data.academicYear || prev.academicYear,
              academicYears: (Array.isArray(data.academicYears) && data.academicYears.length > 0) ? data.academicYears : prev.academicYears,
              teacherPasswordHash: (typeof data.teacherPasswordHash === 'string' && data.teacherPasswordHash.trim()) ? data.teacherPasswordHash.trim() : prev.teacherPasswordHash,
              subjects: (Array.isArray(data.subjects) && data.subjects.length > 0) ? data.subjects : prev.subjects,
              weekAccessConfig: cloudWeekAccess || prev.weekAccessConfig,
              settings: {
                ...prev.settings,
                weekAccessConfig: cloudWeekAccess || prev.settings?.weekAccessConfig,
              },
            }));
          } else {
            // Seed default system settings to cloud if missing
            await pushSystemSettingsToCloud({
              schoolName: appState.schoolName,
              academicYear: appState.academicYear,
              academicYears: appState.academicYears,
              teacherPasswordHash: appState.teacherPasswordHash || 'cooanh2026',
              subjects: appState.subjects || ['Tin học', 'Công nghệ'],
              weekAccessConfig: appState.weekAccessConfig || appState.settings?.weekAccessConfig,
            });
          }
        }
        isInitialLoadDone.current = true;
      } catch (err) {
        console.warn('Initial cloud seed check warning:', err);
      }
    };

    checkAndSeedCloud();

    // Listener for Submissions (Students submitting on any device)
    const unsubSubmissions = onSnapshot(
      collection(db, 'submissions'),
      snapshot => {
        if (!snapshot.empty) {
          const cloudSubs: QuizSubmission[] = [];
          snapshot.forEach(docSnap => {
            cloudSubs.push(docSnap.data() as QuizSubmission);
          });

          setAppState(prev => {
            // Merge cloud submissions with local submissions
            const existingMap = new Map<string, QuizSubmission>();
            prev.submissions.forEach(s => existingMap.set(s.id, s));
            cloudSubs.forEach(s => existingMap.set(s.id, s));
            return {
              ...prev,
              submissions: Array.from(existingMap.values()),
            };
          });
          setLastSyncTime(new Date().toLocaleTimeString('vi-VN'));
        }
      },
      error => {
        handleFirestoreError(error, OperationType.GET, 'submissions');
      }
    );

    // Listener for Students
    const unsubStudents = onSnapshot(
      collection(db, 'students'),
      snapshot => {
        if (!snapshot.empty) {
          const cloudStudents: Student[] = [];
          snapshot.forEach(docSnap => {
            cloudStudents.push(docSnap.data() as Student);
          });
          setAppState(prev => {
            const map = new Map<string, Student>();
            prev.students.forEach(st => map.set(st.id, st));
            cloudStudents.forEach(st => map.set(st.id, st));
            return {
              ...prev,
              students: Array.from(map.values()),
            };
          });
        }
      },
      error => {
        handleFirestoreError(error, OperationType.GET, 'students');
      }
    );

    // Listener for Classes
    const unsubClasses = onSnapshot(
      collection(db, 'classes'),
      snapshot => {
        if (!snapshot.empty) {
          const cloudClasses: SchoolClass[] = [];
          snapshot.forEach(docSnap => {
            cloudClasses.push(docSnap.data() as SchoolClass);
          });
          setAppState(prev => {
            const map = new Map<string, SchoolClass>();
            prev.classes.forEach(c => map.set(c.id, c));
            cloudClasses.forEach(c => map.set(c.id, c));
            return {
              ...prev,
              classes: Array.from(map.values()),
            };
          });
        }
      },
      error => {
        handleFirestoreError(error, OperationType.GET, 'classes');
      }
    );

    // Listener for Lessons (Curriculum & Questions)
    const unsubLessons = onSnapshot(
      collection(db, 'lessons'),
      snapshot => {
        if (!snapshot.empty) {
          const cloudLessons: WeeklyLesson[] = [];
          snapshot.forEach(docSnap => {
            cloudLessons.push(docSnap.data() as WeeklyLesson);
          });
          setAppState(prev => {
            const map = new Map<string, WeeklyLesson>();
            prev.lessons.forEach(l => map.set(l.id, l));
            cloudLessons.forEach(l => map.set(l.id, l));
            return {
              ...prev,
              lessons: Array.from(map.values()).sort((a, b) => a.week - b.week),
            };
          });
        }
      },
      error => {
        handleFirestoreError(error, OperationType.GET, 'lessons');
      }
    );

    // Listener for Periodic Evaluations
    const unsubPeriodic = onSnapshot(
      collection(db, 'periodicEvaluations'),
      snapshot => {
        if (!snapshot.empty) {
          const cloudEvaluations: PeriodicEvaluation[] = [];
          snapshot.forEach(docSnap => {
            cloudEvaluations.push(docSnap.data() as PeriodicEvaluation);
          });
          setAppState(prev => {
            const map = new Map<string, PeriodicEvaluation>();
            prev.periodicEvaluations.forEach(pe => map.set(pe.id, pe));
            cloudEvaluations.forEach(pe => map.set(pe.id, pe));
            return {
              ...prev,
              periodicEvaluations: Array.from(map.values()),
            };
          });
        }
      },
      error => {
        handleFirestoreError(error, OperationType.GET, 'periodicEvaluations');
      }
    );

    // Listener for Global Settings, Academic Years, Teacher Password & Week Access Synchronization
    const unsubSettings = onSnapshot(
      doc(db, 'systemSettings', 'global'),
      docSnap => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setAppState(prev => {
            const cloudPassword = (typeof data.teacherPasswordHash === 'string' && data.teacherPasswordHash.trim())
              ? data.teacherPasswordHash.trim()
              : prev.teacherPasswordHash;

            const cloudWeekAccess = (data.weekAccessConfig && typeof data.weekAccessConfig === 'object')
              ? data.weekAccessConfig
              : prev.weekAccessConfig;

            return {
              ...prev,
              schoolName: data.schoolName || prev.schoolName,
              academicYear: data.academicYear || prev.academicYear,
              academicYears: (Array.isArray(data.academicYears) && data.academicYears.length > 0)
                ? data.academicYears
                : prev.academicYears,
              teacherPasswordHash: cloudPassword,
              subjects: (Array.isArray(data.subjects) && data.subjects.length > 0)
                ? data.subjects
                : prev.subjects,
              weekAccessConfig: cloudWeekAccess,
              settings: {
                ...prev.settings,
                weekAccessConfig: cloudWeekAccess,
              },
            };
          });
          setLastSyncTime(new Date().toLocaleTimeString('vi-VN'));
        }
      },
      error => {
        handleFirestoreError(error, OperationType.GET, 'systemSettings/global');
      }
    );

    return () => {
      unsubSubmissions();
      unsubStudents();
      unsubClasses();
      unsubLessons();
      unsubPeriodic();
      unsubSettings();
    };
  }, [isCloudConnected]);

  // 3. Cross-tab storage listener for instantaneous local tabs sync
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'vuon_hoa_chi_lang_data_v1' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed) {
            setAppState(prev => ({
              ...prev,
              teacherPasswordHash: (typeof parsed.teacherPasswordHash === 'string' && parsed.teacherPasswordHash.trim())
                ? parsed.teacherPasswordHash.trim()
                : prev.teacherPasswordHash,
              weekAccessConfig: (parsed.weekAccessConfig && typeof parsed.weekAccessConfig === 'object')
                ? parsed.weekAccessConfig
                : prev.weekAccessConfig,
              settings: {
                ...prev.settings,
                weekAccessConfig: (parsed.weekAccessConfig && typeof parsed.weekAccessConfig === 'object')
                  ? parsed.weekAccessConfig
                  : prev.settings?.weekAccessConfig,
              },
            }));
          }
        } catch {
          // ignore parsing error
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [setAppState]);

  // Manual Trigger: Force Sync All to Cloud
  const handleForceSyncToCloud = async () => {
    setIsSyncing(true);
    try {
      await uploadFullAppStateToCloud(appState);
      setLastSyncTime(new Date().toLocaleTimeString('vi-VN'));
      setIsCloudConnected(true);
    } catch (err) {
      console.error('Manual sync failed:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isCloudConnected,
    isSyncing,
    lastSyncTime,
    handleForceSyncToCloud,
  };
}
