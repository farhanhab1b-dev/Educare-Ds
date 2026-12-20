import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import ChildReport from '@/components/ChildReport';

// Teacher / therapist: full report for one child in their class.
export default function StaffChildReportPage() {
  const { classId = '', childId = '' } = useParams();
  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <Link to={`/classes/${classId}`} className="inline-flex items-center gap-2 text-primary font-heading font-semibold mb-4 print:hidden">
          <ArrowLeft className="w-4 h-4" /> Back to class
        </Link>
        <ChildReport childId={childId} />
      </div>
    </AppLayout>
  );
}
