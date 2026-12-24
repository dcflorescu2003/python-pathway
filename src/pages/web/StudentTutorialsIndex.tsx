import WebLayout from "@/components/web/WebLayout";
import GuideView from "@/components/web/GuideView";
import { studentGuide } from "@/data/tutorials/students";

const StudentTutorialsIndex = () => (
  <WebLayout>
    <GuideView guide={studentGuide} />
  </WebLayout>
);

export default StudentTutorialsIndex;
