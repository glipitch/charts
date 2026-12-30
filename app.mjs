import "./header/theme.mjs?v=1f1ddc5a73f2";
import * as dialog from "./header/dialog.mjs?v=1f1ddc5a73f2";
import "./header/github.mjs?v=1f1ddc5a73f2";
import "./header/share.mjs?v=1f1ddc5a73f2";
import * as dimensions from "./dimensions.mjs?v=1f1ddc5a73f2";
import * as available from "./available-markets/available.mjs?v=1f1ddc5a73f2";
import * as current from "./current-markets/current.mjs?v=1f1ddc5a73f2";
import "./opacity.mjs?v=1f1ddc5a73f2";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

