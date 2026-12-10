import { loadSvg } from "../utilities.mjs?v=b2f34576e77d";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=b2f34576e77d");
github?.addEventListener("click", event => event.stopPropagation());
