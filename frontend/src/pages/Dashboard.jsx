import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";

const ROLE_STYLES = {
  admin: "border-purple-200 bg-purple-50 text-purple-700",
  teacher: "border-amber-200 bg-amber-50 text-amber-700",
  student: "border-brand-100 bg-brand-50 text-brand-700",
};


export default function Dashboard() {
  const { user } = useAuth();
  return <Container className="py-10">{user?.name}</Container>;
}
