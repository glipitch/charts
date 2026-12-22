import { loadSvg } from "../utilities.mjs?v=38f583e64a72";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=38f583e64a72");
github?.addEventListener("click", event => event.stopPropagation());
