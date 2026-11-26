import { API_URL } from "./api"
import { HttpError } from "./auth"

export interface CurrentUser {
    usuId: number
    nomeUsu: string
    email: string
    identificador: string
    imagem: string | null
}

interface DeleteAccountResponse {
    Message: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null
}

export async function getCurrentUser(): Promise<CurrentUser> {
    const response = await fetch(`${API_URL}/usuario/me`, {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new HttpError(response.status, `Error loading account: ${response.status}`)
    }

    const data: unknown = await response.json()
    if (!isRecord(data)
        || typeof data.usuId !== "number"
        || typeof data.nomeUsu !== "string"
        || typeof data.email !== "string"
        || typeof data.identificador !== "string"
        || (data.imagem !== null && typeof data.imagem !== "string")) {
        throw new Error("Invalid account response.")
    }

    return {
        usuId: data.usuId,
        nomeUsu: data.nomeUsu,
        email: data.email,
        identificador: data.identificador,
        imagem: data.imagem
    }
}

export async function deleteCurrentUser(): Promise<DeleteAccountResponse> {
    const response = await fetch(`${API_URL}/usuario`, {
        method: "DELETE",
        credentials: "include"
    })

    if (!response.ok) {
        throw new HttpError(response.status, `Error deleting account: ${response.status}`)
    }

    const data: unknown = await response.json()
    if (!isRecord(data) || typeof data.Message !== "string") {
        throw new Error("Invalid account deletion response.")
    }

    return { Message: data.Message }
}
