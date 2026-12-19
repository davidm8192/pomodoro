"use client";

import dynamic from "next/dynamic";

/** The game reads saved data from the browser, so it is never rendered on a server. */
const GameLoader = dynamic(() => import("./Game"), { ssr: false });

export default GameLoader;
