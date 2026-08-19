/*
 * Copyright 2024 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

/* eslint-env mocha */

import chai from 'chai';
import chaiAsPromised from 'chai-as-promised';
import sinon from 'sinon';
import sinonChai from 'sinon-chai';
import { brokenBacklinksAudit } from '../assessment/brokenBacklinks.js';

chai.use(sinonChai);
chai.use(chaiAsPromised);
const { expect } = chai;

describe('brokenBacklinksAudit', () => {
  const sandbox = sinon.createSandbox();
  const seoClientStub = {
    getBrokenBacklinks: sandbox.stub(),
  };
  const options = {
    topBacklinks: 50,
    hlxSiteURL: 'main--spacedog--hlxsites.hlx.live',
    siteAuditURL: 'www.space.dog',
  };

  afterEach(() => {
    sandbox.reset();
  });

  it('should return empty array when no broken backlinks found', async () => {
    seoClientStub.getBrokenBacklinks.resolves({ result: { backlinks: [] } });

    const results = await brokenBacklinksAudit(options, { seoClient: seoClientStub });
    expect(results).to.be.empty;
  });

  it('should return empty array when result is missing', async () => {
    seoClientStub.getBrokenBacklinks.resolves({ result: {} });

    const results = await brokenBacklinksAudit(options, { seoClient: seoClientStub });
    expect(results).to.be.empty;
  });

  it('should return mapped broken backlinks with dev URL substitution', async () => {
    const backlink = {
      url_to: 'https://www.space.dog/how-to-float-around-your-tail',
      url_from: 'https://www.tutorials.dog/space-dogs-101',
      title: 'What every space dog should know',
      traffic_domain: 42,
    };
    seoClientStub.getBrokenBacklinks.resolves({ result: { backlinks: [backlink] } });

    const results = await brokenBacklinksAudit(options, { seoClient: seoClientStub });
    expect(results).to.have.lengthOf(1);
    expect(results[0]).to.deep.equal({
      ...backlink,
      original_url_to: backlink.url_to,
      url_to: 'https://main--spacedog--hlxsites.hlx.live/how-to-float-around-your-tail',
    });
  });

  it('should pass topBacklinks limit to seoClient', async () => {
    seoClientStub.getBrokenBacklinks.resolves({ result: { backlinks: [] } });

    await brokenBacklinksAudit(options, { seoClient: seoClientStub });
    expect(seoClientStub.getBrokenBacklinks).to.have.been.calledWith(
      options.siteAuditURL,
      options.topBacklinks,
    );
  });
});
