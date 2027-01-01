#!/bin/bash
# Downloads the photo scans and scanned props used here (all CC0) from the zuujis-cc0 mirror on GitHub into blender/scans/.
cd "$(dirname "$0")"; mkdir -p scans/models; T=$(mktemp -d); H=https://github.com/zuujis-cc0
get(){ [ -d "$T/$1" ] || git clone -q --depth 1 --filter=blob:none --no-checkout "$H/$1" "$T/$1"; git -C "$T/$1" checkout -q HEAD -- "${@:2}"; }
ph(){ local r=polyhaven-textures-$1 n=$2 d=$2/1k/$2; get $r ${d}_diff_1k.jpg ${d}_nor_gl_1k.jpg ${d}_rough_1k.jpg; cp "$T/$r/${d}_diff_1k.jpg" scans/${n}_c.jpg; cp "$T/$r/${d}_nor_gl_1k.jpg" scans/${n}_n.jpg; cp "$T/$r/${d}_rough_1k.jpg" scans/${n}_r.jpg; }
ac(){ local r=ambientcg-materials-$1 n=$2 k; for k in Color:c NormalGL:n Roughness:r Metalness:m; do get $r $n/1K-JPG/${n}_1K-JPG_${k%:*}.jpg 2>/dev/null && cp "$T/$r/$n/1K-JPG/${n}_1K-JPG_${k%:*}.jpg" scans/${n}_${k#*:}.jpg; done; }
md(){ get polyhaven-models-$1 $2/1k; mkdir -p scans/models/$2; cp -r "$T/polyhaven-models-$1/$2/1k/." scans/models/$2/; }
ph wood-3 wood_floor_worn; ph wood-3 rosewood_veneer1; ph wood-4 wood_table_worn; ph wood brown_planks_03
ph ground-and-terrain-3 gravel_stones; ph ground-and-terrain-5 withered_grass
for r in textiles-and-leather textiles-and-leather-2 textiles-and-leather-3; do ph $r gingham_check 2>/dev/null; done
ac painted-wood PaintedWood008A; ac painted-metal PaintedMetal002; ac painted-metal PaintedMetal004
ac metal Metal008; ac metal Metal009; ac metal-2 Metal038; ac metal-2 Metal055A; ac gravel-2 Gravel022
ac surface-imperfections SurfaceImperfections003; ac more-3 Fingerprints003
md lighting Lantern_01; md furniture wooden_stool_01; md electronics-and-appliances mantel_clock_01; md containers-and-storage wooden_bucket_01; md tools-and-equipment wooden_broom
rm -rf "$T"; ls scans | wc -l
