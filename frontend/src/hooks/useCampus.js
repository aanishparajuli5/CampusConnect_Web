import { useContext } from "react";
import { CampusContext } from "../context/campusContext";

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error("useCampus must be used inside CampusProvider");
  }
  return ctx;
}
