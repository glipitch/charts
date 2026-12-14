import "./header/theme.mjs?v=fcd43ff19034";
import * as dialog from "./header/dialog.mjs?v=fcd43ff19034";
import "./header/github.mjs?v=fcd43ff19034";
import "./header/share.mjs?v=fcd43ff19034";
import * as dimensions from "./dimensions.mjs?v=fcd43ff19034";
import * as available from "./available-markets/available.mjs?v=fcd43ff19034";
import * as current from "./current-markets/current.mjs?v=fcd43ff19034";
import "./opacity.mjs?v=fcd43ff19034";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

