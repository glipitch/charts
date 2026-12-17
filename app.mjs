import "./header/theme.mjs?v=26d72d6e299a";
import * as dialog from "./header/dialog.mjs?v=26d72d6e299a";
import "./header/github.mjs?v=26d72d6e299a";
import "./header/share.mjs?v=26d72d6e299a";
import * as dimensions from "./dimensions.mjs?v=26d72d6e299a";
import * as available from "./available-markets/available.mjs?v=26d72d6e299a";
import * as current from "./current-markets/current.mjs?v=26d72d6e299a";
import "./opacity.mjs?v=26d72d6e299a";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

