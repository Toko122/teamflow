import { pool } from "@/lib/db";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";


export async function POST(req: NextRequest) {
     try{
        const body = await req.json()
        const {fullname, email, password} = body

        if(!fullname || !email || !password){
           return NextResponse.json("All fields are required", {status: 400});
        }

        const isExist = await pool.query(
         `SELECT email FROM users WHERE email = $1`,
         [email]
        )

        if(isExist.rows.length > 0) return NextResponse.json({message: 'user already exist'}, {status: 409})

        const passwordHash  = await bcrypt.hash(password, 12)

        const user = await pool.query(
         `INSERT INTO users (fullname, email, password_hash)
          VALUES ($1, $2, $3)
          RETURNING id, email, fullname
         `,
         [fullname, email, passwordHash]
        )

        const result = user.rows[0]

        return NextResponse.json({ message: "User registered", result}, { status: 201 });

     }catch(err: any){
        console.log(err);
        return NextResponse.json({message: "error register user", error: err.message}, {status: 500})
     }
}