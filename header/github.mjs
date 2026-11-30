import { loadSvg } from "../utilities.mjs?v=4827dbe36e15";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=4827dbe36e15");
github?.addEventListener("click", event => event.stopPropagation());
