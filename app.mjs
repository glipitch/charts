import "./header/theme.mjs?v=cd5831e08f13";
import * as dialog from "./header/dialog.mjs?v=cd5831e08f13";
import "./header/github.mjs?v=cd5831e08f13";
import "./header/share.mjs?v=cd5831e08f13";
import * as dimensions from "./dimensions.mjs?v=cd5831e08f13";
import * as available from "./available-markets/available.mjs?v=cd5831e08f13";
import * as current from "./current-markets/current.mjs?v=cd5831e08f13";
import "./opacity.mjs?v=cd5831e08f13";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

