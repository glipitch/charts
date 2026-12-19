import "./header/theme.mjs?v=8f46e5ed07bb";
import * as dialog from "./header/dialog.mjs?v=8f46e5ed07bb";
import "./header/github.mjs?v=8f46e5ed07bb";
import "./header/share.mjs?v=8f46e5ed07bb";
import * as dimensions from "./dimensions.mjs?v=8f46e5ed07bb";
import * as available from "./available-markets/available.mjs?v=8f46e5ed07bb";
import * as current from "./current-markets/current.mjs?v=8f46e5ed07bb";
import "./opacity.mjs?v=8f46e5ed07bb";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

