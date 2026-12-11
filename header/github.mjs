import { loadSvg } from "../utilities.mjs?v=421653384baa";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=421653384baa");
github?.addEventListener("click", event => event.stopPropagation());
