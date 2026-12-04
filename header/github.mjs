import { loadSvg } from "../utilities.mjs?v=d28fb1c2266e";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=d28fb1c2266e");
github?.addEventListener("click", event => event.stopPropagation());
