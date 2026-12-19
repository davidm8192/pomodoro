import { redirect } from "next/navigation";

/** The timer used to live here. Old links go to the game. */
export default function TimerPage() {
  redirect("/");
}
