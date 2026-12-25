import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";

export default function GoBackButton() {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 min-h-11 lg:absolute lg:top-1/2 lg:-translate-y-1/2 text-lg transition-colors"
        >
            <ArrowLeftIcon className="w-7 h-7 mr-1" />
            Back
        </button>
    )
}