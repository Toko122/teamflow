import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { pool } from "@/lib/db";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

export async function POST(req: NextRequest) {
    try {
        const { firstname, lastname, email, message } = await req.json();

        if (!firstname || !lastname || !email || !message) {
            return NextResponse.json({ message: "All fields are required" }, { status: 400 });
        }

        await pool.query(
            "INSERT INTO contact (firstname, lastname, email, message) VALUES ($1, $2, $3, $4)",
            [firstname, lastname, email, message]
        );

        await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: process.env.SMTP_USER,
            replyTo: email,
            subject: `New message from ${firstname} ${lastname}`,
            text: `Name: ${firstname} ${lastname}\nEmail: ${email}\n\n${message}`,
        });

        return NextResponse.json({ message: "Message sent" });
    } catch (err) {
        console.log(err);
        return NextResponse.json({ message: "Error sending message" }, { status: 500 });
    }
}