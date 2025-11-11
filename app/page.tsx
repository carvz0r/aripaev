import { Search } from "lucide-react";
import SalaryAnalyzer from "./components/SalaryAnalyzer";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 font-sans dark:bg-gray-900">
      <main className="flex min-h-screen w-full md:max-w-5xl flex-col items-center sm:items-start shadow-xl shadow-gray-200 dark:shadow-gray-700 bg-white dark:bg-gray-800 gap-16 px-8 py-10 md:py-20 md:px-16">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mx-auto">
          <Search width={25} strokeWidth={4} className="inline-flex mr-2 rotate-40 relative top-[-4]"/> Analyse your wage in Estonia
        </h1>
        <SalaryAnalyzer />
      </main>
    </div>
  );
}
