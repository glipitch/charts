import "./header/theme.mjs?v=dd9dddf72b2d";
import * as dialog from "./header/dialog.mjs?v=dd9dddf72b2d";
import "./header/github.mjs?v=dd9dddf72b2d";
import "./header/share.mjs?v=dd9dddf72b2d";
import * as dimensions from "./dimensions.mjs?v=dd9dddf72b2d";
import * as available from "./available-markets/available.mjs?v=dd9dddf72b2d";
import * as current from "./current-markets/current.mjs?v=dd9dddf72b2d";
import "./opacity.mjs?v=dd9dddf72b2d";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

