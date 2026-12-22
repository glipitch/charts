import "./header/theme.mjs?v=38f583e64a72";
import * as dialog from "./header/dialog.mjs?v=38f583e64a72";
import "./header/github.mjs?v=38f583e64a72";
import "./header/share.mjs?v=38f583e64a72";
import * as dimensions from "./dimensions.mjs?v=38f583e64a72";
import * as available from "./available-markets/available.mjs?v=38f583e64a72";
import * as current from "./current-markets/current.mjs?v=38f583e64a72";
import "./opacity.mjs?v=38f583e64a72";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

