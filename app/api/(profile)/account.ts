import { db } from "@/src/prisma/db";

export async function createAccount(userSub: string, email: string) {
    try {
        await db.orm.public.USERDETAILS.create({
            sUB: userSub,
            eMAIL: email,
        });
    } catch (error) {
        console.error("Failed to create account record:", error);
        throw error;
    }
}

export async function updateAccount(email: string) {
    try {
        await db.orm.public.USERDETAILS
            .where({ eMAIL: email })
            .update({ sTATUS: true });
    } catch (error) {
        console.error("Failed to update account status:", error);
        throw error;
    }
}