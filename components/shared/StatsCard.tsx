import { IconType } from 'react-icons';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: IconType;
  color: string;
  dark?: boolean;
}

export default function StatsCard({ label, value, icon: Icon, color, dark }: StatsCardProps) {
  return (
    <div className={`${dark ? 'bg-gray-800' : 'bg-white'} p-4 md:p-6 rounded-lg shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-xs md:text-sm ${dark ? 'text-gray-400' : 'text-gray-600'}`}>{label}</p>
          <p className={`text-2xl md:text-3xl font-bold mt-2 ${dark ? 'text-white' : 'text-gray-900'}`}>{value}</p>
        </div>
        <div className={`${color} p-2 md:p-3 rounded-full`}>
          <Icon className="text-white text-xl md:text-2xl" />
        </div>
      </div>
    </div>
  );
}
