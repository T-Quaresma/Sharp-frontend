import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Undo2 } from "lucide-react"
import BottomNav from "../../components/BottomNav/BottomNav"
import Header from "../../components/Header/Header"
import { logoutUser } from "../../services/auth"
import { deleteCurrentUser, getCurrentUser } from "../../services/user"
import type { CurrentUser } from "../../services/user"

function SettingsPage() {
    const [user, setUser] = useState<CurrentUser | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [confirmationText, setConfirmationText] = useState("")
    const [deleting, setDeleting] = useState(false)
    const [accountDeleted, setAccountDeleted] = useState(false)
    const [loggingOut, setLoggingOut] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        let cancelled = false

        async function loadUser() {
            try {
                const currentUser = await getCurrentUser()
                if (!cancelled) setUser(currentUser)
            } catch (loadError) {
                console.error("Error loading account settings:", loadError)
                if (!cancelled) setError("Could not load your account details.")
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadUser()

        return () => {
            cancelled = true
        }
    }, [])

    async function handleLogout(accountWasDeleted = accountDeleted) {
        setLoggingOut(true)
        setError(null)
        try {
            await logoutUser()
            navigate("/login", { replace: true })
        } catch (logoutError) {
            console.error("Logout failed:", logoutError)
            setError(accountWasDeleted
                ? "Your account was deleted, but the session could not be closed. Please try logging out again."
                : "Could not log out. Please try again.")
        } finally {
            setLoggingOut(false)
        }
    }

    async function handleDeleteAccount() {
        setDeleting(true)
        setError(null)
        try {
            await deleteCurrentUser()
            setAccountDeleted(true)
            setConfirmDelete(false)
            setConfirmationText("")
            await handleLogout(true)
        } catch (deleteError) {
            console.error("Account deletion failed:", deleteError)
            setError("Could not delete your account. Please try again.")
        } finally {
            setDeleting(false)
        }
    }

    return (
        <div className="relative min-h-screen bg-[#BCE0F3] pb-[160px]">
            <Header />
            <button
                type="button"
                title="Return to main page"
                onClick={() => navigate("/")}
                className="absolute top-36 z-50 flex cursor-pointer flex-col items-center gap-1 text-white"
                style={{ left: "calc(12.5% - 50px)" }}
            >
                <Undo2 size={36} color="white" />
                <span className="text-2xl">Return</span>
            </button>
            <main className="mx-auto w-[90%] max-w-2xl pt-8">
                <h2 className="mb-5 text-center text-2xl font-bold text-[#5C7E8D]">
                    Account Settings
                </h2>
                <section className="rounded-2xl bg-[#E1EFF4] p-6 sm:p-8">
                    {loading ? (
                        <p role="status" className="text-center text-[#5C7E8D]">
                            Loading account...
                        </p>
                    ) : accountDeleted ? (
                        <div className="flex flex-col items-center gap-4 text-center">
                            <p className="text-[#5C7E8D]">
                                Your account has been deleted.
                            </p>
                            {error && (
                                <p role="alert" className="text-sm text-red-600">{error}</p>
                            )}
                            <button
                                type="button"
                                onClick={() => handleLogout()}
                                disabled={loggingOut}
                                className="rounded-full bg-[#5ca6db] px-6 py-2 font-semibold text-white disabled:opacity-50"
                            >
                                {loggingOut ? "Logging out..." : "Log out"}
                            </button>
                        </div>
                    ) : (
                        <>
                            {error && (
                                <p role="alert" className="mb-4 text-center text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            {user && (
                                <div className="mb-8 flex flex-col gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-[#758B94]">Name</p>
                                        <p className="text-[#5C7E8D]">{user.nomeUsu}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-[#758B94]">Email</p>
                                        <p className="text-[#5C7E8D]">{user.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-[#758B94]">Your identification</p>
                                        <p className="select-all font-semibold text-[#5C7E8D]">
                                            {user.identificador}
                                        </p>
                                        <p className="mt-1 text-xs text-[#758B94]">
                                            Your unique account identifier.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {!confirmDelete ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setError(null)
                                        setConfirmDelete(true)
                                    }}
                                    disabled={loading || !user}
                                    className="rounded-full bg-[#D22D39] px-5 py-2 font-semibold text-white disabled:opacity-50"
                                >
                                    Delete Account
                                </button>
                            ) : (
                                <div className="rounded-xl border border-red-200 bg-white p-4">
                                    <h3 className="font-bold text-red-700">Delete your account?</h3>
                                    <p className="my-2 text-sm text-[#5C7E8D]">
                                        This permanently deletes your account, groups, activities, schedules, and participant records. This cannot be undone.
                                    </p>
                                    <label className="mb-3 block text-sm text-[#5C7E8D]">
                                        Type DELETE to confirm
                                        <input
                                            autoComplete="off"
                                            value={confirmationText}
                                            onChange={event => setConfirmationText(event.target.value)}
                                            className="mt-1 w-full rounded-lg border border-[#B9D9E5] px-3 py-2 outline-none focus:border-[#26A5FF]"
                                        />
                                    </label>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setConfirmDelete(false)
                                                setConfirmationText("")
                                            }}
                                            disabled={deleting}
                                            className="rounded-full bg-[#87A7B8] px-4 py-2 text-white disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleDeleteAccount}
                                            disabled={confirmationText !== "DELETE" || deleting}
                                            className="rounded-full bg-[#D22D39] px-4 py-2 font-semibold text-white disabled:opacity-50"
                                        >
                                            {deleting ? "Deleting..." : "Delete permanently"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </main>
            <BottomNav />
        </div>
    )
}

export default SettingsPage
