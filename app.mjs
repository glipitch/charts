import "./header/theme.mjs?v=e652215f48d2";
import * as dialog from "./header/dialog.mjs?v=e652215f48d2";
import "./header/github.mjs?v=e652215f48d2";
import "./header/share.mjs?v=e652215f48d2";
import * as dimensions from "./dimensions.mjs?v=e652215f48d2";
import * as available from "./available-markets/available.mjs?v=e652215f48d2";
import * as current from "./current-markets/current.mjs?v=e652215f48d2";
import "./opacity.mjs?v=e652215f48d2";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

