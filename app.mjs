import "./header/theme.mjs?v=af3a39691574";
import * as dialog from "./header/dialog.mjs?v=af3a39691574";
import "./header/github.mjs?v=af3a39691574";
import "./header/share.mjs?v=af3a39691574";
import * as dimensions from "./dimensions.mjs?v=af3a39691574";
import * as available from "./available-markets/available.mjs?v=af3a39691574";
import * as current from "./current-markets/current.mjs?v=af3a39691574";
import "./opacity.mjs?v=af3a39691574";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

