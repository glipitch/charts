import { loadSvg } from "../utilities.mjs?v=bbe1bf83841d";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=bbe1bf83841d");
github?.addEventListener("click", event => event.stopPropagation());
