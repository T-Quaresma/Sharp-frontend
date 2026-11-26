
import { Bell, LogOut, Settings, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import InvitationsPanel from "../Invitations/Invitations";
import { logoutUser } from "../../services/auth";
import { getReceivedInvitations } from "../../services/participante";
import { getCurrentUser } from "../../services/user";

function Header() {
    const [showInvitations, setShowInvitations] = useState(false);
    const [pendingInvitationCount, setPendingInvitationCount] = useState(0);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [logoutError, setLogoutError] = useState<string | null>(null);
    const [loggingOut, setLoggingOut] = useState(false);
    const [userImage, setUserImage] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        async function loadUserImage() {
            try {
                const user = await getCurrentUser();
                if (!cancelled) setUserImage(user.imagem);
            } catch (error) {
                if (!cancelled) {
                    console.error("Could not load current user avatar:", error);
                }
            }
        }

        loadUserImage();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function refreshInvitationCount() {
            try {
                const invitations = await getReceivedInvitations();
                if (!cancelled) {
                    setPendingInvitationCount(invitations.length);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Could not load pending invitation count:", error);
                }
            }
        }

        refreshInvitationCount();
        window.addEventListener("focus", refreshInvitationCount);

        return () => {
            cancelled = true;
            window.removeEventListener("focus", refreshInvitationCount);
        };
    }, []);

    async function handleLogout() {
        setLoggingOut(true);
        setLogoutError(null);
        try {
            await logoutUser();
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
            setLogoutError("Could not log out. Please try again.");
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <header className="relative flex items-center justify-between px-6 py-4">
            <button
                type="button"
                onClick={() => navigate("/")}
                className="cursor-pointer"
            >
                <h1 className="text-white font-bold text-[2rem]">
                    SHARP
                </h1>
            </button>
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={() => {
                        setShowInvitations(!showInvitations);
                        setShowUserMenu(false);
                    }}
                    aria-label={pendingInvitationCount > 0
                        ? `Open invitations (${pendingInvitationCount} pending)`
                        : "Open invitations"}
                    aria-expanded={showInvitations}
                    className="relative cursor-pointer"
                >
                    <Bell size={24} color="#386A81" />
                    {pendingInvitationCount > 0 && (
                        <span
                            aria-hidden="true"
                            className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white"
                        >
                            {pendingInvitationCount > 9 ? "9+" : pendingInvitationCount}
                        </span>
                    )}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setShowUserMenu(!showUserMenu);
                        setShowInvitations(false);
                        setLogoutError(null);
                    }}
                    aria-label="Open account menu"
                    aria-expanded={showUserMenu}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full"
                >
                    {userImage ? (
                        <img
                            src={userImage}
                            alt=""
                            className="h-full w-full object-cover"
                            onError={() => {
                                console.error("Could not load current user avatar image.");
                                setUserImage(null);
                            }}
                        />
                    ) : (
                        <UserRound size={24} color="#386A81" />
                    )}
                </button>
            </div>

            {showInvitations && (
                <div className="absolute right-16 top-16 z-50 bg-[#E1EFF4] rounded-xl p-4 shadow-lg">
                    <InvitationsPanel onInvitationCountChange={setPendingInvitationCount} />
                </div>
            )}
            {showUserMenu && (
                <div className="absolute right-6 top-16 z-50 w-56 rounded-xl bg-[#E1EFF4] p-3 shadow-lg">
                    <button
                        type="button"
                        onClick={() => {
                            setShowUserMenu(false);
                            navigate("/settings");
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[#5C7E8D] hover:bg-white"
                    >
                        <Settings size={18} />
                        Account Settings
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[#5C7E8D] hover:bg-white disabled:opacity-50"
                    >
                        <LogOut size={18} />
                        {loggingOut ? "Logging out..." : "Log out"}
                    </button>
                    {logoutError && (
                        <p role="alert" className="px-3 pt-2 text-sm text-red-600">
                            {logoutError}
                        </p>
                    )}
                </div>
            )}
        </header>
    );
}

export default Header;
