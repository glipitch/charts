import "./header/theme.mjs?v=62675f780f88";
import * as dialog from "./header/dialog.mjs?v=62675f780f88";
import "./header/github.mjs?v=62675f780f88";
import "./header/share.mjs?v=62675f780f88";
import * as dimensions from "./dimensions.mjs?v=62675f780f88";
import * as available from "./available-markets/available.mjs?v=62675f780f88";
import * as current from "./current-markets/current.mjs?v=62675f780f88";
import "./opacity.mjs?v=62675f780f88";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

