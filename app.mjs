import "./header/theme.mjs?v=02da287d218c";
import * as dialog from "./header/dialog.mjs?v=02da287d218c";
import "./header/github.mjs?v=02da287d218c";
import "./header/share.mjs?v=02da287d218c";
import * as dimensions from "./dimensions.mjs?v=02da287d218c";
import * as available from "./available-markets/available.mjs?v=02da287d218c";
import * as current from "./current-markets/current.mjs?v=02da287d218c";
import "./opacity.mjs?v=02da287d218c";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

