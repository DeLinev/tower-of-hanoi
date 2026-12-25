import type { CardProps } from "../../types/ui.types";

export function Card({ children, Icon, title } : CardProps) {
    return (
        <div className="flex flex-col items-center justify-start flex-1 gap-4 p-4">
            {
                (Icon || title) &&
                <div className="flex items-center gap-1">
                    {
                        Icon &&
                        <Icon className="text-gray-600 dark:text-gray-300 w-8 h-8" aria-hidden="true" />
                    }
                    <h1 className="font-serif text-2xl sm:text-3xl text-gray-900 dark:text-white">{title}</h1>
                </div>
            }           
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 w-full max-w-xl flex flex-col gap-4 border border-gray-100 dark:border-gray-700">
                {children}
            </div>
        </div>
    )
}