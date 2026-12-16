import "./header/theme.mjs?v=4fe8a1b47a0c";
import * as dialog from "./header/dialog.mjs?v=4fe8a1b47a0c";
import "./header/github.mjs?v=4fe8a1b47a0c";
import "./header/share.mjs?v=4fe8a1b47a0c";
import * as dimensions from "./dimensions.mjs?v=4fe8a1b47a0c";
import * as available from "./available-markets/available.mjs?v=4fe8a1b47a0c";
import * as current from "./current-markets/current.mjs?v=4fe8a1b47a0c";
import "./opacity.mjs?v=4fe8a1b47a0c";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

