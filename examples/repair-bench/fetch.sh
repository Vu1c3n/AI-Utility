#!/bin/bash
# Gets the CC0 scans (Poly Haven, ambientCG) from the zuujis-cc0 mirrors on GitHub into scans/. About 160 MB.
set -e
cd "$(dirname "$0")"; mkdir -p scans; cd scans
get(){ r=$1; shift; [ -d "$r" ] || git clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/zuujis-cc0/$r"; git -C "$r" checkout -q HEAD -- "$@"; }
get polyhaven-models-tools-and-equipment flathead_screwdriver/2k
get polyhaven-models-containers-and-storage small_oil_can_01/2k
get polyhaven-models-apparel-and-personal-items vintage_pocket_watch/2k
get polyhaven-textures-textiles-and-leather brown_leather/2k
get polyhaven-textures-wood-3 rosewood_veneer1/2k
get polyhaven-textures-wood-4 wood_table_worn/2k
get polyhaven-hdris-interiors-2 vintage_measuring_lab/vintage_measuring_lab_2k.hdr
get ambientcg-materials-metal Metal008/1K-JPG
get ambientcg-materials-surface-imperfections SurfaceImperfections003/1K-JPG
get ambientcg-materials-more-3 Fingerprints003/1K-JPG
