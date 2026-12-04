import "./header/theme.mjs?v=d28fb1c2266e";
import * as dialog from "./header/dialog.mjs?v=d28fb1c2266e";
import "./header/github.mjs?v=d28fb1c2266e";
import "./header/share.mjs?v=d28fb1c2266e";
import * as dimensions from "./dimensions.mjs?v=d28fb1c2266e";
import * as available from "./available-markets/available.mjs?v=d28fb1c2266e";
import * as current from "./current-markets/current.mjs?v=d28fb1c2266e";
import "./opacity.mjs?v=d28fb1c2266e";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

