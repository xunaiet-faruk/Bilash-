"use client";
import { useEffect } from "react";
import { useCart } from "../providers";
export default function CartRefresh() { const { reload } = useCart(); useEffect(() => { reload(); }, [reload]); return null; }
