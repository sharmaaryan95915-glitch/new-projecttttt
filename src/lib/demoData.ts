import type { Application, ApplicationStatus } from '../types';
import type { Department } from '../config/portal';

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

function demo(
  id: string,
  fullName: string,
  department: Department,
  city: string,
  state: string,
  status: ApplicationStatus,
  ageDays: number,
): Application {
  const submittedAt = daysFromNow(-ageDays);
  const history: Application['history'] = [{ status: 'Application Received', at: submittedAt, note: 'Demo record.' }];
  if (status !== 'Application Received') history.push({ status, at: daysFromNow(-ageDays + 1) });
  const approved = ['Interview Approved', 'Interview Completed', 'Selected', 'Not Selected'].includes(status);
  const slug = fullName.toLowerCase().replace(/[^a-z]+/g, '.');
  return {
    id,
    fullName,
    mobile: '98' + id.replace(/\D/g, '').padEnd(8, '0').slice(0, 8),
    email: `${slug}@example.com`,
    city,
    state,
    preferredDate: daysFromNow(3).slice(0, 10),
    preferredTime: '11:00 AM',
    department,
    resume: { name: `${slug.replace(/\./g, '_')}_resume.pdf`, size: 182_400, type: 'application/pdf' },
    additionalInfo: 'Sample candidate generated for demonstrating the admin workflow.',
    status,
    submittedAt,
    updatedAt: history[history.length - 1].at,
    history,
    interview: approved
      ? { date: daysFromNow(2).slice(0, 10), time: '11:00 AM', mode: 'Video call', instructions: 'Join 10 minutes early with a valid photo ID.' }
      : null,
    joiningDate: '',
    training: { unlocked: false, completedLessons: [] },
    documents: { unlocked: false, signatures: {} },
    isDemo: true,
  };
}

export function buildDemoApplications(): Application[] {
  return [
    demo('PS-DEMO-A1', 'Ananya Sharma', 'Marketing & Digital Branding', 'Pune', 'Maharashtra', 'Application Received', 1),
    demo('PS-DEMO-B2', 'Rohit Verma', 'Operations Team', 'Lucknow', 'Uttar Pradesh', 'Under Review', 3),
    demo('PS-DEMO-C3', 'Priya Nair', 'Human Resources (HR)', 'Kochi', 'Kerala', 'Interview Approved', 5),
    demo('PS-DEMO-D4', 'Arjun Mehta', 'Telecaller / Calling Executive', 'Jaipur', 'Rajasthan', 'Interview Rejected', 6),
    demo('PS-DEMO-E5', 'Sneha Iyer', 'Operations Team', 'Chennai', 'Tamil Nadu', 'Selected', 9),
  ];
}
