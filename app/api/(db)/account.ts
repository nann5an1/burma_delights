import { env } from "@/lib/env";
import prisma from "@/src/prisma/prismaClient";

export async function createProfileAccount(){
    await prisma.USERDETAILS.findFirst
}