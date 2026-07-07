import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";

export default function GoBackButton() {
    const navigate = useNavigate();

    return (
        <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-400 hover:text-gray-300 absolute top-1/2 -translate-y-1/2 text-lg"
        >
            <ArrowLeftIcon className="w-7 h-7 mr-1" />
            Back
        </button>
    )
}