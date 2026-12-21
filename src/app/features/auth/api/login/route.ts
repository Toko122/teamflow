import { pool } from "@/lib/db";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'

export async function POST(req: NextRequest) {
     try{
        const {email, password} = await req.json()

        if(!email || !password){
            return NextResponse.json("All fields are required", {status: 400});
        }

       const { rows } = await pool.query(
  `SELECT id, email, fullname, password_hash FROM users WHERE email = $1`,
  [email]
)
const user = rows[0]
if (!user) {
  return NextResponse.json({ message: "Invalid Credentials" }, { status: 401 })
}

const isMatch = await bcrypt.compare(password, user.password_hash)
if (!isMatch) {
  return NextResponse.json({ message: "Invalid Credentials" }, { status: 401 })
}

        const token = jwt.sign({id: user.id}, process.env.JWT!, {expiresIn: '2d'})

        const response = NextResponse.json({
            message: "Logged in",
            user: { id: user.id, email: user.email, fullname: user.fullname },
        });

        response.cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 2,
        });

        return response

     }catch(err: any){
        console.log(err);
        return NextResponse.json({message: 'error login user', error: err.message}, {status: 500})
     }
}