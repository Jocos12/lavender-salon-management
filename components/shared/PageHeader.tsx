interface PageHeaderProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-[#3d2817] via-[#4a3320] to-[#3d2817] text-white p-6 md:p-8 rounded-2xl shadow-xl border border-[#c9a961]/20 animate-slide-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center gap-2">
            {title}
            <span className="text-[#c9a961]">✦</span>
          </h1>
          <p className="text-sm md:text-base text-gray-200/90">
            {description}
          </p>
        </div>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}
