import { loadSvg } from "../utilities.mjs?v=02da287d218c";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=02da287d218c");
github?.addEventListener("click", event => event.stopPropagation());
