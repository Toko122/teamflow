'use client'

import { useEffect, useState } from "react"
import axios from "@/lib/axios"

type User = { id: string; email: string; fullname: string }

export function useAuth() {
    const [user, setUser] = useState<User | null>(null)

    useEffect(() => {
        axios.get('/features/auth/api/me')
            .then((res) => setUser(res.data.user))
            .catch(() => setUser(null))
    }, [])

    return user
}