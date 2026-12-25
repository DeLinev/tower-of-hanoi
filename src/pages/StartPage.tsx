import { useEffect } from "react";
import { scheduleGamePreload } from "./loadGamePage";
import { Cog6ToothIcon } from "@heroicons/react/16/solid"
import { Layout } from "../components/layout/Layout"
import type { Difficulty, SettingsFormData } from "../types/game.types";
import { Button } from "../components/common/Button";
import { Card } from "../components/common/Card";
import useLocalStorage from "../hooks/useLocalStorage";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useGameSettingsStore } from "../stores/useGameSettingsStore";

export function StartPage() {
    useEffect(scheduleGamePreload, []);
    const navigate = useNavigate();
    const { difficulty, setDifficulty } = useGameSettingsStore();
    const [currentPlayer, setCurrentPlayer] = useLocalStorage<string>("currentPlayer", "Player1");

    const { register, handleSubmit, watch, formState: { errors } } = useForm<SettingsFormData>({
        defaultValues: {
            nickname: currentPlayer,
            difficultyValue: difficulty.value,
            isTimerOn: difficulty.isTimerOn,
            customDisks: difficulty.disks,
            timeLimitMin: Math.floor((difficulty.timeLimit ?? 0) / 60),
            timeLimitSec: (difficulty.timeLimit ?? 0) % 60
        }
    });

    const isTimerOn = watch("isTimerOn");

    const onFormSubmit = (data: SettingsFormData) => {
        const selectedDifficulty: Difficulty = {
            value: "custom",
            label: "Custom",
            disks: data.customDisks,
            description: "Custom difficulty",
            isTimerOn: data.isTimerOn,
            timeLimit: data.isTimerOn ? data.timeLimitMin * 60 + data.timeLimitSec : undefined
        }

        setDifficulty(selectedDifficulty);
        setCurrentPlayer(data.nickname);
        navigate('/game');
    }

    const inputClass = "min-w-0 min-h-11 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 outline-2 outline-offset-1 outline-transparent focus:outline-blue-500 focus:border-transparent transition-colors";

    return (
        <>
            <Layout>
                <div className="setup flex flex-col flex-1">
                    <Card Icon={Cog6ToothIcon} title="Game Settings">
                        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onFormSubmit)}>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="nickname" className="text-gray-700 dark:text-gray-300">Nickname:</label>
                                <input
                                    id="nickname"
                                    className={inputClass}
                                    {...register("nickname", {
                                        required: 'Nickname is required',
                                        minLength: { value: 3, message: "Length of the nickname must be at least 3." },
                                        maxLength: { value: 10, message: "Length of the nickname should not exceed 10." },
                                        pattern: {
                                            value: /^[A-Za-z0-9_]+$/,
                                            message: "Nickname may only contain letters, numbers and underscores."
                                        }
                                    })}
                                />
                                {errors.nickname && (
                                    <p className="text-red-500 dark:text-red-400">{errors.nickname.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="customDisks" className="text-gray-700 dark:text-gray-300">Number of disks:</label>
                                <input
                                    id="customDisks"
                                    type="number"
                                    className={inputClass}
                                    {...register("customDisks", {
                                        required: 'Number of disks is required',
                                        min: { value: 3, message: "Number of disks must be at least 3." },
                                        max: { value: 10, message: "Number of disks should not exceed 10." },
                                        valueAsNumber: true
                                    })}
                                />
                                {errors.customDisks && (
                                    <p className="text-red-500 dark:text-red-400">{errors.customDisks.message}</p>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    id="isTimerOn"
                                    type="checkbox"
                                    className="w-5 h-5 accent-blue-600 cursor-pointer"
                                    {...register("isTimerOn")}
                                />
                                <label htmlFor="isTimerOn" className="text-gray-700 dark:text-gray-300 cursor-pointer">Turn on time limit?</label>
                                {errors.isTimerOn && (
                                    <p className="text-red-500 dark:text-red-400">{errors.isTimerOn.message}</p>
                                )}
                            </div>

                            {isTimerOn && (
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="timeLimitMin" className="text-gray-700 dark:text-gray-300">Time limit:</label>
                                    <div className="flex gap-2 items-baseline">
                                        <input
                                            id="timeLimitMin"
                                            type="number"
                                            className={`w-15 ${inputClass}`}
                                            {...register("timeLimitMin", {
                                                required: true,
                                                min: { value: 0, message: "Minutes time limit should not be negative." },
                                                max: { value: 60, message: "Minutes time limit should not exceed 60 minutes." },
                                                valueAsNumber: true
                                            })}
                                        />
                                        <div className="font-bold text-gray-700 dark:text-gray-300">m</div>
                                        <div className="mx-3 font-bold text-gray-700 dark:text-gray-300">:</div>
                                        <input
                                            id="timeLimitSec" aria-label="Seconds"
                                            type="number"
                                            className={`w-15 ${inputClass}`}
                                            {...register("timeLimitSec", {
                                                required: true,
                                                min: { value: 0, message: "Seconds time limit should not be negative." },
                                                max: { value: 59, message: "Seconds time limit should not exceed 59 seconds." },
                                                validate: (seconds, values) =>
                                                    !values.isTimerOn || values.timeLimitMin > 0 || seconds > 0 ||
                                                    "Choose a time limit of at least one second.",
                                                valueAsNumber: true
                                            })}
                                        />
                                        <div className="font-bold text-gray-700 dark:text-gray-300">s</div>
                                    </div>
                                    {errors.timeLimitMin && (
                                        <p className="text-red-500 dark:text-red-400">{errors.timeLimitMin.message}</p>
                                    )}
                                    {errors.timeLimitSec && (
                                        <p className="text-red-500 dark:text-red-400">{errors.timeLimitSec.message}</p>
                                    )}
                                </div>
                            )}

                            <Button
                                variant="primary"
                                size="large"
                                fullWidth
                            >
                                Start Game
                            </Button>
                        </form>
                    </Card>
                </div>
                <Button
                    onClick={() => navigate("/scoreboard")}
                    variant="secondary"
                    rounded="roundedTop"
                >
                    Scoreboard
                </Button>
            </Layout>
        </>
    )
}