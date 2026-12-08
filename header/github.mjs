import { loadSvg } from "../utilities.mjs?v=9f3d58d4fa20";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=9f3d58d4fa20");
github?.addEventListener("click", event => event.stopPropagation());
