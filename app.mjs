import "./header/theme.mjs?v=cc1fea98d9de";
import * as dialog from "./header/dialog.mjs?v=cc1fea98d9de";
import "./header/github.mjs?v=cc1fea98d9de";
import "./header/share.mjs?v=cc1fea98d9de";
import * as dimensions from "./dimensions.mjs?v=cc1fea98d9de";
import * as available from "./available-markets/available.mjs?v=cc1fea98d9de";
import * as current from "./current-markets/current.mjs?v=cc1fea98d9de";
import "./opacity.mjs?v=cc1fea98d9de";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

