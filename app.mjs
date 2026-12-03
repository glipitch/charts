import "./header/theme.mjs?v=675a0957c59d";
import * as dialog from "./header/dialog.mjs?v=675a0957c59d";
import "./header/github.mjs?v=675a0957c59d";
import "./header/share.mjs?v=675a0957c59d";
import * as dimensions from "./dimensions.mjs?v=675a0957c59d";
import * as available from "./available-markets/available.mjs?v=675a0957c59d";
import * as current from "./current-markets/current.mjs?v=675a0957c59d";
import "./opacity.mjs?v=675a0957c59d";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

