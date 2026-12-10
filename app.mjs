import "./header/theme.mjs?v=b2f34576e77d";
import * as dialog from "./header/dialog.mjs?v=b2f34576e77d";
import "./header/github.mjs?v=b2f34576e77d";
import "./header/share.mjs?v=b2f34576e77d";
import * as dimensions from "./dimensions.mjs?v=b2f34576e77d";
import * as available from "./available-markets/available.mjs?v=b2f34576e77d";
import * as current from "./current-markets/current.mjs?v=b2f34576e77d";
import "./opacity.mjs?v=b2f34576e77d";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

