const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PharmaAnchor Smart Contract", function () {
  let PharmaAnchor, pharma;
    let admin, manufacturer, distributor, retailer, consumer;

      beforeEach(async function () {
          [admin, manufacturer, distributor, retailer, consumer] = await ethers.getSigners();
              PharmaAnchor = await ethers.getContractFactory("PharmaAnchor");
                  pharma = await PharmaAnchor.deploy();
                      await pharma.waitForDeployment();
                        });

                          it("Admin dapat mendaftarkan user baru dengan peran tertentu", async function () {
                              await pharma.connect(admin).registerUser(manufacturer.address, 1);
                                  await pharma.connect(admin).registerUser(distributor.address, 2);
                                      await pharma.connect(admin).registerUser(retailer.address, 3);
                                          await pharma.connect(admin).registerUser(consumer.address, 4);

                                              expect(await pharma.getUserRole(manufacturer.address)).to.equal(1);
                                                  expect(await pharma.getUserRole(distributor.address)).to.equal(2);
                                                    });

                                                      it("Non-admin tidak boleh mendaftarkan user", async function () {
                                                          await expect(
                                                                pharma.connect(manufacturer).registerUser(distributor.address, 2)
                                                                    ).to.be.revertedWith("Hanya admin");
                                                                      });

                                                                        it("Manufacturer dapat membuat batch baru", async function () {
                                                                            await pharma.connect(admin).registerUser(manufacturer.address, 1);
                                                                                await pharma.connect(manufacturer).createBatch("BATCH001", "Paracetamol", "HASH1");

                                                                                    const [id, name, cert, owner] = await pharma.getBatch("BATCH001");
                                                                                        expect(id).to.equal("BATCH001");
                                                                                            expect(name).to.equal("Paracetamol");
                                                                                                expect(owner).to.equal(manufacturer.address);
                                                                                                  });

                                                                                                    it("Non-manufacturer tidak boleh membuat batch", async function () {
                                                                                                        await pharma.connect(admin).registerUser(distributor.address, 2);

                                                                                                            await expect(
                                                                                                                  pharma.connect(distributor).createBatch("BATCH002", "Ibuprofen", "HASH2")
                                                                                                                      ).to.be.revertedWith("Role tidak diizinkan");
                                                                                                                        });

                                                                                                                          it("Batch dapat ditransfer dari manufacturer ke distributor", async function () {
                                                                                                                              await pharma.connect(admin).registerUser(manufacturer.address, 1);
                                                                                                                                  await pharma.connect(admin).registerUser(distributor.address, 2);

                                                                                                                                      await pharma.connect(manufacturer).createBatch("BATCH003", "Amoxicillin", "HASH3");
                                                                                                                                          await pharma.connect(manufacturer).transferBatch("BATCH003", distributor.address);

                                                                                                                                              const [, , , owner] = await pharma.getBatch("BATCH003");
                                                                                                                                                  expect(owner).to.equal(distributor.address);
                                                                                                                                                    });

                                                                                                                                                      it("Tidak bisa transfer batch jika bukan pemiliknya", async function () {
                                                                                                                                                          await pharma.connect(admin).registerUser(manufacturer.address, 1);
                                                                                                                                                              await pharma.connect(admin).registerUser(distributor.address, 2);
                                                                                                                                                                  await pharma.connect(manufacturer).createBatch("BATCH004", "Cetirizine", "HASH4");

                                                                                                                                                                      await expect(
                                                                                                                                                                            pharma.connect(distributor).transferBatch("BATCH004", admin.address)
                                                                                                                                                                                ).to.be.revertedWith("Bukan pemilik batch");
                                                                                                                                                                                  });

                                                                                                                                                                                    it("Riwayat distribusi batch tercatat dengan benar", async function () {
                                                                                                                                                                                        await pharma.connect(admin).registerUser(manufacturer.address, 1);
                                                                                                                                                                                            await pharma.connect(admin).registerUser(distributor.address, 2);
                                                                                                                                                                                                await pharma.connect(admin).registerUser(retailer.address, 3);

                                                                                                                                                                                                    await pharma.connect(manufacturer).createBatch("BATCH005", "Azithromycin", "HASH5");
                                                                                                                                                                                                        await pharma.connect(manufacturer).transferBatch("BATCH005", distributor.address);
                                                                                                                                                                                                            await pharma.connect(distributor).transferBatch("BATCH005", retailer.address);

                                                                                                                                                                                                                const history = await pharma.getBatchHistory("BATCH005");
                                                                                                                                                                                                                    expect(history.length).to.equal(2);
                                                                                                                                                                                                                      });
                                                                                                                                                                                                                      });
                                                                                                                                                                                                                      